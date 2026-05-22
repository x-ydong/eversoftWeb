<template>
  <div class="app-container" style="background: #f3f3f3">
    <header>
      <template v-for="(item, index) in buttonData">
        <!-- v-permission="item.permission"   -->
        <el-button
          :key="index"
          @click="clickFormBtn(item.type)"
          :type="item.type"
          :icon="item.icon"
          size="small"
          v-show="item.states.includes(state)"
          >{{ item.text }}
        </el-button>
      </template>
    </header>

    <div class="form-box">
      <!-- :rules="rules" -->
      <el-form inline v-model="form" ref="ruleForm">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="form-box-item">
              <label>维修设备</label>
              <el-form-item class="input-class" prop="machId">
                <bl-select
                  v-model="form.machId"
                  size="mini"
                  :options="machList"
                  :props="{ label: 'name', value: 'id' }"
                  clearable
                  filterable
                  placeholder="设备"
                />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="form-box-item">
              <label>维修类型</label>
              <el-form-item class="input-class">
                <bl-select
                  v-model="form.type"
                  size="mini"
                  :options="types"
                  :props="{ label: 'name', value: 'id' }"
                  clearable
                  filterable
                  placeholder="类型"
                />
                <!-- <el-input v-model="input" placeholder="请输入内容" /> -->
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="form-box-item">
              <label>维修人员</label>
              <el-form-item class="input-class" prop="repairer">
                <bl-select
                  v-model="form.repairer"
                  size="mini"
                  :options="workers"
                  :props="{ label: 'username', value: 'id' }"
                  clearable
                  filterable
                  placeholder="维修人"
                />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="form-box-item">
              <label>申请部门</label>
              <el-form-item class="input-class">
                <treeselect
                  size="mini"
                  v-model="form.deptId"
                  :options="depts"
                  placeholder="选择部门"
                  style="width: 140px"
                />
              </el-form-item>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="6">
            <div class="form-box-item">
              <label>申请人员</label>
              <el-form-item class="input-class">
                <bl-select
                  v-model="form.userId"
                  :options="tenders"
                  :props="{ label: 'username', value: 'id' }"
                  clearable
                  size="mini"
                  filterable
                  placeholder=""
                  @visible-change="getTenderer"
                />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="14">
            <div class="form-box-item">
              <label style="width: 0.8rem; margin: 0">维修时间</label>
              <el-form-item class="input-class">
                <el-date-picker
                  v-model="form.repairTimeRange"
                  prefix-icon=""
                  value-format="yyyy-MM-dd HH:mm:ss"
                  size="mini"
                  style="width: 215px"
                  type="datetimerange"
                  placeholder="选择时间"
                />
              </el-form-item>
            </div>
          </el-col>
        </el-row>
      </el-form>

      <el-table :data="form.details" stripe style="width: 100%">
        <el-table-column prop="materialName" label="配件"> </el-table-column>
        <el-table-column prop="materialSize" label="规格"> </el-table-column>
        <el-table-column prop="materialUnit" label="单位"> </el-table-column>
        <el-table-column prop="number" label="数量">
          <template slot-scope="scope">
            <el-input
              @input="numberPriceInput(scope.row)"
              v-model="scope.row.number"
              size="mini"
              onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
              onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
              type="number"
              oninput="if(value.length>9)value=value.slice(0,9)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="price" label="单价">
          <template slot-scope="scope">
            <el-input
              @input="numberPriceInput(scope.row)"
              v-model="scope.row.price"
              size="mini"
              type="number"
            />
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额">
          <template slot-scope="scope">
            <el-input
              @change="amountChange"
              @blur="amountChange"
              v-model="scope.row.amount"
              readonly
              size="mini"
              type="number"
            />
          </template>
        </el-table-column>
        <el-table-column prop="supplier_maintainer" label="厂商维修员">
          <template slot-scope="scope">
            <el-input v-model="scope.row.supplierMaintainer" size="mini" />
          </template>
        </el-table-column>
        <el-table-column prop="supplier_name" label="厂商名称">
          <template slot-scope="scope">
            <el-input v-model="scope.row.supplierName" size="mini" />
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="说明">
          <template slot-scope="scope">
            <el-input v-model="scope.row.remark" size="mini" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="scope">
            <el-button
              @click="form.details.splice(scope.$index, 1)"
              type="text"
              size="small"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="remarks">
      <ul>
        <li>
          <label>故障表现</label>
          <el-input
            v-model="form.faultPhenomenon"
            placeholder="请输入内容"
          ></el-input>
        </li>
        <li>
          <label>预防措施</label>
          <el-input
            v-model="form.prevention"
            placeholder="请输入内容"
          ></el-input>
        </li>
        <li>
          <label>维修原因</label>
          <el-input v-model="form.reason" placeholder="请输入内容"></el-input>
        </li>
      </ul>
    </div>

    <footer>
      <TemplatePrint
        style="display: flex"
        :module-name="'REPAIR'"
        :print-template="print"
      />
      <div class="some-information">
        <ul>
          <li>
            <span>总金额：</span>
            <span>333</span>
          </li>
          <li>
            <span>创建时间：</span>
            <span>333</span>
          </li>
          <li>
            <span>开单人：</span>
            <span>333</span>
          </li>
          <li>
            <span>审核人：</span>
            <span>333</span>
          </li>
        </ul>
      </div>
    </footer>

    <!-- 多选物料    -->
    <el-dialog
      v-if="showMultiple"
      class="material-dialog multiple-material"
      append-to-body
      :visible.sync="showMultiple"
      width="60%"
      lock-scroll
    >
      <Material @reception="reception" :father-material="materialDtos" />
    </el-dialog>
  </div>
</template>

<script>
import Material from "@/components/material";
import crudmr from "@/api/base/machineR";
import { initData } from "@/api/data";
import { getDepts } from "@/api/system/dept";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import TemplatePrint from "@/components/TemplatePrint";
export default {
  props: {
    machList: {
      type: Array,
      default: () => [],
    },
  },
  components: {
    TemplatePrint,
    Treeselect,
    Material,
  },
  data() {
    return {
      rules: {
        machId: [
          { required: true, message: "请选择维修设备", trigger: "blur" },
        ],
        repairer: [
          { required: true, message: "请选择维修人员", trigger: "blur" },
        ],
      },
      materialDtos: [],
      showMultiple: false,
      form: {
        faultPhenomenon: "",
        prevention: "",
        reason: "",
        begin: "",
        end: "",
        type: "",
        machId: "",
        details: [],
        repairTimeRange: "",
        userId: "",
        deptId: "",
        repairer: "",
      },
      workers: [],
      depts: [],
      tenders: [],
      print: {
        // 打印数据
        main: [],
        details: [],
      },
      state: "SAVED",
      buttonData: [
        {
          text: "保存",
          type: "save",
          states: ["SAVED"],
        },
        {
          text: "审核",
          type: "review",
          states: ["SAVED"],
        },
        {
          text: "反审核",
          type: "unReview",
          states: ["REVIEWED"],
        },
        {
          text: "完成",
          type: "finish",
          states: ["REVIEWED"],
        },
        {
          text: "导入物料",
          type: "material",
          states: ["SAVED"],
        },
      ],
    };
  },
  created() {
    this.loadDepts();
    this.getWorkers();
    this.getRepairType();
  },
  methods: {
    printTemplate() {
      const printTemplates = JSON.parse(JSON.stringify(this.form));
      if (printTemplates.details) {
        this.print.details = [...printTemplates.details];
      } else {
        this.print.details = [];
      }
      delete printTemplates.details;
      this.print.main.push(printTemplates);
    },

    // 获取维修类型
    getRepairType() {
      crudmr.queryAllType().then((res) => {
        if (res.success) {
          this.types = res.data.content;
        }
      });
    },
    // 计算总金额
    amountChange() {
      let count = 0;
      if (this.form.details) {
        this.form.details.forEach((item) => {
          if (item.amount) {
            count += parseInt(item.amount);
          } else {
            count += parseInt(0);
          }
        });
      }

      this.$set(this.form, "amount", count);
    },
    // 金额
    numberPriceInput(row) {
      row.amount = parseInt(row.number) * Number(row.price) || 0;
      this.amountChange();
    },
    reception(val) {
      console.log("val", val);
      if (!val) return (this.showMultiple = false);
      if (val.length > 0) {
        const arr = [];
        val.forEach((item) => {
          arr.push({
            materialId: item.materialId,
            materialName: item.name,
            materialSize: item.size,
            materialUnit: item.unit,
            amount:
              item.amount || Number(item.amount) * Number(item.number) || 0,
            number: item.number || 0,
            price: item.price ? item.price : 0,
            code: item.code,
            weight: item.weight,
          });
        });
        this.form.details = arr;
        this.showMultiple = false;
      }
    },

    clickFormBtn(type) {
      switch (type) {
        case "save":
          this.saveFn();
          break;
        case "review":
          this.reviewFn();
          break;
        case "unReview":
          this.disReviewFn();
          break;
        case "finish":
          this.finishFn();
          break;
        case "material":
          this.showMultiple = true;
          break;
      }
    },
    saveFn() {
      if (this.form.repairTimeRange) {
        this.$set(this.form, "begin", this.form.repairTimeRange[0]);
        this.$set(this.form, "end", this.form.repairTimeRange[1]);
      }

      if (!this.form.machId) {
        this.$message({
          message: "请选择维修设备!",
          type: "warning",
        });
        return;
      }

      if (!this.form.repairer) {
        this.$message({
          message: "请选择维修人!",
          type: "warning",
        });
        return;
      }

      if (!this.form.prevention) {
        this.$message({
          message: "请输入预防措施!",
          type: "warning",
        });
        return;
      }

      if (!this.form.reason) {
        this.$message({
          message: "请输入维修原因!",
          type: "warning",
        });
        return;
      }

      crudmr.save(this.form).then((res) => {
        if (res.success) {
          const list = [];
          list.push(res.data.content.begin);
          list.push(res.data.content.end);
          this.$message.success("保存成功！");
          this.form = res.data.content;
          this.state = res.data.content.state;
          this.printTemplate();
          this.$set(this.form, "repairTimeRange", list);
        }
      });
    },
    reviewFn() {
      crudmr.review(this.form.id).then((res) => {
        if (res.success) {
          const list = [];
          list.push(res.data.content.begin);
          list.push(res.data.content.end);
          this.form = res.data.content;
          this.$set(this.form, "repairTimeRange", list);
          this.state = res.data.content.state;
          this.printTemplate();
          this.$message.success("审核成功！");
        }
      });
    },
    disReviewFn() {
      crudmr.disReview(this.form.id).then((res) => {
        if (res.success) {
          const list = [];
          list.push(res.data.content.begin);
          list.push(res.data.content.end);
          this.form = res.data.content;
          this.$set(this.form, "repairTimeRange", list);
          this.state = res.data.content.state;
          this.printTemplate();
          this.$message.success("反审核成功！");
        }
      });
    },

    finishFn() {
      crudmr.finish(this.form.id).then((res) => {
        if (res.success) {
          this.$message.success("完成成功！");
          this.state = "FINISHED";
        }
      });
    },

    // 获取维修人
    getWorkers() {
      crudmr.queryAllWorkPeople().then((res) => {
        if (res.success) {
          this.workers = res.data.content;
        }
      });
    },
    // 获取弹窗内部门数据
    async loadDepts() {
      const res = await getDepts({ size: 999 });
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach((item) => {
          this.loadSupDepts(item);
        });
      }
    },

    // 获取部门子数据
    loadSupDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach((item) => data.children.push(item));
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    // 获取申请人
    getTenderer() {
      const url = "/acl/user";
      const params = {
        deptId: this.form.deptId,
      };
      initData(url, params).then((res) => {
        if (res.success) {
          this.tenders = res.data.content;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
header {
  display: flex;
  background: #ffffff;
  padding: 0.14rem 0.15rem;
  box-sizing: border-box;
  margin-bottom: 0.08rem;
}

.form-box {
  font-size: 0.16rem;
  background: #ffffff;
  margin-bottom: 0.08rem;
  box-sizing: border-box;
  padding: 0.16rem;
  .form-box-item {
    display: flex;
    align-items: center;
    margin-bottom: 0.18rem;
    label {
      margin-right: 0.08rem;
      width: 0.9rem;
    }
    .input-class {
      width: 2rem;
      margin-bottom: 0;
    }
  }
}

.remarks {
  background: #ffffff;
  margin-bottom: 0.08rem;
  font-size: 0.16rem;
  ul {
    li {
      align-items: center;
      box-sizing: border-box;
      padding: 0.16rem 0.17rem;
      display: flex;
      box-sizing: border-box;
      label {
        width: 0.8rem;
      }
    }
  }
}
footer {
  align-items: center;
  justify-content: space-between;
  display: flex;
  background: #ffffff;
  padding: 0.14rem 0.4rem;
  box-sizing: border-box;
}

.some-information {
  font-size: 0.16rem;
  ul {
    display: flex;
    li {
      margin-right: 0.34rem;
      span {
        &:first-child {
          color: #86909c;
        }
      }
    }
  }
}
</style>
