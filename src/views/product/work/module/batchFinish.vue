<template>
  <el-dialog
    class="change-machine-dialog"
    append-to-body
    :visible.sync="show"
    width="70%"
    @close="close"
  >
    <div class="change-machine-title">批次完成工单</div>
    <el-form ref="form" :model="form" :rules="rules">
      <el-form-item label="仓库" prop="machine">
        <el-select
          v-model="form.warehouseId"
          @change="formWarehouseChange"
          placeholder="请选择仓库"
        >
          <el-option
            v-for="item in warehouse"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-table :data="form.workSheet" height="500">
        <el-table-column
          v-if="isUnion"
          align="center"
          label="合版工单号"
          prop="workUnionCode"
        />
        <el-table-column align="center" label="工单号" prop="workCode" />
        <el-table-column align="center" label="成品名称" prop="prodName" />
        <el-table-column align="center" label="成品尺寸" prop="prodSpec" />
        <el-table-column align="center" label="生成数" prop="prodNumber" />
        <el-table-column align="center" label="已完成数" prop="finishedNum" />
        <el-table-column align="center" label="本次完成数" prop="theFinishNum">
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`workSheet.${scope.$index}.theFinishNum`"
              :rules="rules.theFinishNum"
            >
              <el-input
                v-model.trim="scope.row.theFinishNum"
                oninput="value=value.replace(/[^0-9.]/g,'')"
                placeholder="本次完成数"
              />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column align="center" label="延期原因" prop="expireReason">
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`workSheet.${scope.$index}.expireReason`"
              :rules="rules.expireReason"
            >
              <el-input
                v-model="scope.row.expireReason"
                placeholder="延期原因"
              />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column align="center" label="仓库名称" prop="warehouseId">
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`workSheet.${scope.$index}.warehouseId`"
              :rules="rules.warehouseId"
            >
              <el-select
                v-model="scope.row.warehouseId"
                placeholder="请选择仓库"
                @change="warehouseChange($event, scope.row)"
              >
                <el-option
                  v-for="item in warehouse"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column align="center" label="物料库位" prop="locationId">
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`workSheet.${scope.$index}.locationId`"
              :rules="rules.locationId"
            >
              <el-select
                v-model="scope.row.locationId"
                placeholder="请选择库位"
              >
                <el-option
                  v-for="item in scope.row.locationOptions"
                  :key="item.label"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="close"> 取消 </el-button>
      <el-button type="primary" @click="accomplish" :loading="finishLoading">
        完成
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { clearDuplication } from "@/utils/index.js";
import crudWork from "@/api/production/work";
import {
  queryLocationListByWarehouseId,
  warehouseCombo,
} from "@/api/logistics/manage";
export default {
  name: "batchFinish",
  data() {
    return {
      show: false,
      form: {
        warehouseId: null,
        workSheet: [],
      },
      //合版工单
      unionData: [],
      options: [],
      rules: {},
      isUnion: false,
      // warehouse: [],
      finishLoading: false,
    };
  },
  props: {
    workData: {
      type: Array,
      default() {
        return [];
      },
    },
    warehouse: {
      type: Array,
      default() {
        return [];
      },
    },
  },
  created() {
    // this.getWarehouse();
  },
  methods: {
    // 仓库名
    getWarehouse() {
      warehouseCombo("成品").then((res) => {
        this.warehouse = res.data.content;
      });
    },
    async getTable() {
      this.show = true;

      const ids = clearDuplication(this.workData, "id").map((item) => item.id);

      if (this.workData.find((item) => item.isUnion)) {
        this.isUnion = true;
        //合版工单
        const res = await crudWork.getFinishUnionBatch(ids);
        if (res.success) {
          const data = [];
          res.data.content.forEach((item) => {
            item.details.forEach((el) => {
              el.workUnionCode = item.workUnionCode;
              el.locationOptions = [];
              if (this.form.warehouseId) {
                el.warehouseId = this.form.warehouseId;
                this.warehouseChange(id, el);
              }
              data.push(el);
            });
          });
          this.unionData = res.data.content;
          this.form.workSheet = data;
        }
      } else {
        const res = await crudWork.getFinishBatch(ids);
        if (res.success) {
          res.data.content.forEach((item) => {
            item.locationOptions = [];
            if (this.form.warehouseId) {
              item.warehouseId = this.form.warehouseId;
              this.warehouseChange(id, item);
            }
          });
          this.form.workSheet = res.data.content;
        }
      }
    },
    formWarehouseChange(id) {
      this.form.workSheet.forEach((item) => {
        item.warehouseId = id;
        this.warehouseChange(id, item);
      });
    },
    //仓库改变获取库位
    warehouseChange(id, item) {
      queryLocationListByWarehouseId({ id }).then((res) => {
        item.locationOptions = res.data.content;
      });
    },
    close() {
      this.isUnion = false;
      this.show = false;
      this.form = {
        warehouseId: null,
        workSheet: [],
      };
    },
    accomplish() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.finishLoading = true;
          let res = null;
          if (this.workData.find((item) => item.isUnion)) {
            //合版工单
            res = await crudWork.finishUnionPut(this.unionData);
          } else {
            res = await crudWork.finishBatchPut(this.form.workSheet);
          }
          if (res.success) {
            this.$message.success("完成成功!");
            this.close();
            this.$emit('getTableData');
            this.finishLoading = false;
          } else {
            this.finishLoading = false;
          }
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.change-machine-dialog {
  ::v-deep .el-dialog__header {
    padding: 0 20px;
  }
  ::v-deep .el-dialog__body {
    padding-top: 18px;
  }
  .change-machine-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
  }
  .el-form {
    ::v-deep .is-center {
      padding-top: 0;
    }
    .splitNumber-form-item {
      padding-top: 10px;
      margin-bottom: 9px;
      ::v-deep .el-input__inner {
        height: 24px;
      }
      ::v-deep .el-form-item__error {
        top: 28px;
      }
    }
  }
}
</style>
<style lang="scss">
.select-machine-name,
.select-machine-workEndTime {
  display: inline-block;
  width: 135px;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
