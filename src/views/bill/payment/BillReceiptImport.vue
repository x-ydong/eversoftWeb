<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
      />
      <AdvancedTable
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        @select="onTableSelect"
        :tableHeight="550"
        :minHeight="550"
        ref="tabelRef"
        funType="search"
        rowKey="resourceDetailsId"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <u-table-column
            type="selection"
            width="55"
            :reserve-selection="true"
          />
        </template>
      </AdvancedTable>
    </div>
    <span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import AdvancedTable from "@/components/AdvancedTable";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as paymentApi from "@/api/bill/payment";
import bus from "@/utils/bus";
import { clearDuplication } from "@/utils";
export default {
  name: "BillReceiptImport",
  components: {
    AdvancedForm,
    AdvancedTable,
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    contactId: {
      type: String,
      default: "",
    },
    contactType: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED"],
          },
        ],
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      that: this,
      configurationArr: [],
      buttonData: [],
      selectData: [],
      emptyColumn: {
        visible: true,
      },
    };
  },
  created() {
    this.hanleLayoutData();
  },
  destroyed() {},
  mounted() {
    //得到configuration后再请求
    getSelectData(this.configuration);
  },
  methods: {
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
      if (val.length) {
        if (val.length - this.selectData.length == 1) {
          if (
            val[val.length - 1].verifyCode ||
            val[val.length - 1].verifyFlag === false
          ) {
            return;
          } else {
            this.$notify.warning({
              title: "提示",
              message: "该单据未对账请确认是否导入",
            });
          }
        } else if (val.length > this.selectData.length) {
          val.some((item) => {
            if (item.verifyCode || item.verifyFlag === false) {
              return;
            } else {
              this.$notify.warning({
                title: "提示",
                message: "该单据未对账请确认是否导入",
              });
              return true;
            }
          });
        }
      }
    },
    /*判断当前表格勾选的是选中的还是取消选中的 */
    onTableSelect(rows, row) {
      let selected = rows.length && rows.indexOf(row) !== -1;
      //console.log(selected)  // true就是选中，0或者false是取消选中
      // if (selected){
      //   if (row.verifyCode||row.verifyFlag===false){
      //     return;
      //   }else{
      //     this.$notify.warning({
      //       title: "提示",
      //       message: "该单据未对账请确认是否导入",
      //     });
      //   }
      // }
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {},
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign(
        { contactType: this.contactType },
        pager,
        this.formData,
        {
          contactId: this.contactId,
        }
      );
      paymentApi
        .getPurchaseInStorageVo(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
            this.$nextTick(() => {
              setTimeout(() => {
                if (this.tableData.content.length) {
                  this.tableData.content.forEach((item) => {
                    if (
                      this.selectData.find(
                        (it) => it.resourceDetailsId === item.resourceDetailsId
                      )
                    ) {
                      this.$refs[
                        "tabelRef"
                      ].$children[0].$children[0].$children[0].toggleRowSelection(
                        [{ row: item, selected: true }]
                      );
                    }
                  });
                }
              }, 0);
            });
          }
        })
        .catch(() => {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      let searchFromConfig = findConfig("218");
      // 获取查询表格配置数据
      let tableConfig = findConfig("216");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData(this.pager);
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //判断是否选中
      if (this.selectData.length) {
        bus.$emit(
          "selectBillReceiptData",
          clearDuplication(this.selectData, "resourceDetailsId")
        );
        this.$layer.close(this.layerid);
      } else {
        this.$message.warning("未选中数据!");
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
.dialog-footer {
  float: right;
}
</style>
