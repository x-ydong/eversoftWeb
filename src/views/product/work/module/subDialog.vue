<template>
  <el-dialog
    class="sub_edition"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="960px"
    title="分版明细"
  >
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />

    <div class="sub_con">
      <div class="cus_table">
        <el-table
          id="none_bg_bor_sel"
          border
          :data="dataList"
          style="width: 100%"
        >
          <template v-for="(item, index) in tableColumn">
            <el-table-column
              :prop="item.field"
              :width="item.width"
              :label="item.title"
              v-if="item.display"
              align="center"
              :key="index"
            >
              <template slot-scope="scope">
                <div v-if="item.field === 'partName'">
                  <el-select
                    v-model="scope.row.partObj"
                    clearable
                    size="mini"
                    placeholder=""
                    value-key="partId"
                    @change="partChange($event, scope.row)"
                  >
                    <el-option
                      v-for="ele in parts"
                      :key="ele.partId"
                      :label="ele.partName"
                      :value="ele"
                    />
                  </el-select>
                </div>

                <div
                  v-else-if="
                    item.field === 'beginPage' || item.field === 'tieSerial'
                  "
                >
                  <el-input
                    v-model="scope.row[item.field]"
                    size="mini"
                    type="number"
                  />
                </div>

                <div
                  v-else-if="
                    item.field === 'beginPage' ||
                      item.field === 'tieSerial' ||
                      item.field === 'endPage'
                  "
                >
                  <el-input
                    v-model="scope.row[item.field]"
                    size="mini"
                    type="number"
                  />
                </div>

                <div v-else-if="item.field === 'requirement'">
                  <el-input v-model="scope.row[item.field]" size="mini" />
                </div>

                <div v-else>
                  <el-input v-model="scope.row[item.field]" size="mini" />
                </div>
              </template>
            </el-table-column>
          </template>
          <el-table-column label="操作" align="center">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                @click="deleteRow(scope.$index)"
                ><i class="el-icon-delete"
              /></el-button>
              <el-button type="text" @click="addRow"
                ><i class="el-icon-circle-plus-outline"
              /></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="text" @click="addRow">添加</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </span>
  </el-dialog>
</template>

<script>
import columnEditor from "@/components/ColumnEditor";
import {
  saveSubEdition,
  querySubEdition,
  subTabale
} from "@/api/production/workSheet";

export default {
  name: "SubDialog",
  data() {
    return {
      dialogVisible: false,
      parts: [],
      dataList: [],
      tableColumn: [],
      workId: null,
      workPid: null
    };
  },
  components: { columnEditor },

  methods: {
    getTableColumn() {
      subTabale().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    deleteRow(index) {
      this.dataList = this.dataList.filter((item, idx) => {
        return idx !== index;
      });
    },

    addRow() {
      const obj = {
        beginPage: null,
        endPage: null,
        requirement: null,
        tieSerial: null,
        reservedField1: null,
        reservedField2: null,
        reservedField3: null
      };
      this.dataList.push(obj);
    },

    save() {
      if (!this.dataList.length) {
        this.$message.info("当前没有数据可以保存！");
        return;
      }
      this.dataList.forEach(item => {
        this.$set(item, "workId", this.workId);
      });
      saveSubEdition(this.dataList).then(res => {
        if (res.success) {
          this.$message.success("保存成功！");
        }
      });
    },

    query() {
      querySubEdition(this.workId).then(async res => {
        if (res.success) {
          //有pid视为改单 
          if(res.data.content.length == 0 && this.workPid){
            const res2 = await querySubEdition(this.workPid)
            if(res2.success){
              this.dataList = res2.data.content;
              this.dataList.forEach(item=>{
                //id置空保存即为新增  工单id替换成新改工单的id
                item.id = null
                item.workId = this.workId
                const activePart = this.parts.find(el=>el.partName == item.partName)
                if(activePart == undefined){
                  item.partId = null
                  item.partName = null
                }else{
                  item.partId = activePart.partId
                }
                const partObj = {
                  partId: item.partId,
                  partName: item.partName
                };
                this.$set(item, "partObj", partObj);
              })
            }
          }else{
            this.dataList = res.data.content;
            if (this.dataList.length > 0) {
              this.dataList.forEach(item => {
                const partObj = {
                  partId: item.partId,
                  partName: item.partName
                };
                this.$set(item, "partObj", partObj);
              });
            }
          }
        }
      });
    },

    partChange(e, row) {
      this.$set(row, "partId", e.partId);
      this.$set(row, "partName", e.partName);
    },

    openDialog(parts,workId,workPid) {
      this.getTableColumn();
      this.dialogVisible = true;
      this.parts = parts;
      this.workId = workId;
      this.workPid = workPid
      this.query();
    },

    beforeClose() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
</style>

<style lang="scss">
#none_bg_bor_sel {
  .el-input--mini .el-input__inner {
    height: 18px;
    line-height: 18px;
    border: none !important;
    background: none !important;
  }
  .el-input__suffix {
    top: 1px;
  }
  .el-input--mini .el-input__icon {
    line-height: 20px;
  }
  .el-select .el-input .el-select__caret {
    font-size: 12px;
  }
}
</style>
